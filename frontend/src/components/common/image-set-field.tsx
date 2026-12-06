import { useEffect, useId, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Ellipsis, ImagePlus, Star, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { cn } from '@/shared/utils/cn';
import { ImageSlide } from './image-slide';
import { AuthorizedImage } from './AuthorizedImage';
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES, type ImageSetItem } from './image-set';

interface ImageSetFieldProps {
  id?: string;
  label: string;
  description?: ReactNode;
  value: ImageSetItem[];
  onChange: (value: ImageSetItem[]) => void;
  min: number;
  max: number;
  /** Error from the form or the server, shown under the field. */
  error?: string;
  disabled?: boolean;
}

/**
 * Photo set of a facility (plan 20): pick JPEG/PNG/WebP files (button or drop), preview them, reorder,
 * choose the cover (first photo) and remove. Every action is a menu item, so it works with the keyboard.
 */
export function ImageSetField({ id, label, description, value, onChange, min, max, error, disabled }: ImageSetFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState('');
  // Object URLs of picked files are revoked when they leave the set or the field unmounts.
  const previews = useRef(new Set<string>());
  useEffect(() => () => { previews.current.forEach(url => URL.revokeObjectURL(url)); }, []);

  const add = (files: FileList | File[]) => {
    const picked = [...files];
    const valid = picked.filter(file => ACCEPTED_IMAGE_TYPES.includes(file.type) && file.size <= MAX_IMAGE_BYTES);
    const room = Math.max(0, max - value.length);
    const accepted = valid.slice(0, room);
    const skipped = picked.length - accepted.length;
    setNotice(skipped ? `Đã bỏ qua ${skipped} ảnh: chỉ nhận JPEG, PNG, WebP tối đa 5 MB và tối đa ${max} ảnh.` : '');
    if (!accepted.length) return;
    onChange([...value, ...accepted.map(file => {
      const previewUrl = URL.createObjectURL(file);
      previews.current.add(previewUrl);
      return { key: `new-${previewUrl}`, kind: 'new' as const, file, previewUrl };
    })]);
  };
  const remove = (index: number) => {
    const item = value[index];
    if (item.kind === 'new') { URL.revokeObjectURL(item.previewUrl); previews.current.delete(item.previewUrl); }
    onChange(value.filter((_, at) => at !== index));
  };
  const move = (from: number, to: number) => {
    if (to < 0 || to >= value.length) return;
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };
  const onDrop = (event: DragEvent) => {
    event.preventDefault(); setDragging(false);
    if (!disabled) add(event.dataTransfer.files);
  };

  const outsideRange = value.length < min || value.length > max;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const shownError = error || notice;

  return <fieldset className="flex min-w-0 flex-col gap-3" aria-describedby={[hintId, shownError ? errorId : ''].filter(Boolean).join(' ')} disabled={disabled}>
    <legend className="text-sm font-semibold">{label}</legend>
    {description && <p className="-mt-1 text-sm leading-6 text-muted-foreground">{description}</p>}
    {value.length > 0 && <ImageSlide label={`Xem trước ${label}`} className="aspect-16/10 rounded-lg"
      images={value.map((item, index) => ({ url: item.kind === 'existing' ? item.thumbUrl : item.previewUrl, alt: `Ảnh ${index + 1}${index === 0 ? ' (ảnh bìa)' : ''}` }))} />}
    {value.length > 0 && <ol className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3">
      {value.map((item, index) => <li key={item.key} className="relative overflow-hidden rounded-lg border border-border bg-muted">
        <div className="aspect-4/3">
          {item.kind === 'existing'
            ? <AuthorizedImage src={item.thumbUrl} alt={`Ảnh ${index + 1}`} />
            : <img src={item.previewUrl} alt={`Ảnh ${index + 1} (mới)`} className="block size-full object-cover" />}
        </div>
        <span className={cn('absolute left-2 top-2 rounded-full px-2.5 py-1 text-xs font-bold shadow-sm', index === 0 ? 'bg-primary text-primary-foreground' : 'bg-card/95 text-foreground')}>
          {index === 0 ? 'Ảnh bìa' : index + 1}
        </span>
        {item.kind === 'new' && <span className="absolute bottom-2 left-2 rounded-full bg-card/95 px-2 py-0.5 text-xs font-semibold text-primary">Mới</span>}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" size="icon" className="absolute right-2 top-2 size-11 rounded-full bg-card/95" aria-label={`Thao tác ảnh ${index + 1}`}>
              <Ellipsis aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            {index > 0 && <DropdownMenuItem onSelect={() => move(index, 0)}><Star aria-hidden="true" />Đặt làm ảnh bìa</DropdownMenuItem>}
            {index > 0 && <DropdownMenuItem onSelect={() => move(index, index - 1)}><ArrowLeft aria-hidden="true" />Dời lên trước</DropdownMenuItem>}
            {index < value.length - 1 && <DropdownMenuItem onSelect={() => move(index, index + 1)}><ArrowRight aria-hidden="true" />Dời ra sau</DropdownMenuItem>}
            <DropdownMenuItem className="text-danger focus:bg-danger-bg focus:text-danger" onSelect={() => remove(index)}><Trash2 aria-hidden="true" />Xóa ảnh</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </li>)}
    </ol>}
    {value.length < max && <div
      onDragOver={event => { event.preventDefault(); if (!disabled) setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn('flex flex-col items-center gap-2 rounded-lg border border-dashed p-5 text-center transition-colors',
        dragging ? 'border-primary bg-accent' : 'border-input bg-soft')}>
      <ImagePlus aria-hidden="true" className="size-6 text-primary" />
      <p className="text-sm text-muted-foreground">Kéo ảnh vào đây hoặc</p>
      <Button type="button" variant="outline" className="h-11" onClick={() => input.current?.click()}>Chọn ảnh</Button>
      <input ref={input} id={fieldId} type="file" accept={ACCEPTED_IMAGE_TYPES.join(',')} multiple className="sr-only" tabIndex={-1}
        onChange={event => { if (event.target.files) add(event.target.files); event.target.value = ''; }} />
    </div>}
    <p id={hintId} className={cn('text-xs', outsideRange ? 'text-caution' : 'text-muted-foreground')}>
      {value.length}/{max} ảnh · cần tối thiểu {min} ảnh · ảnh đầu tiên là ảnh bìa · JPEG, PNG hoặc WebP, tối đa 5 MB mỗi ảnh.
    </p>
    {shownError && <p id={errorId} role="alert" className="text-sm font-medium text-danger">{shownError}</p>}
  </fieldset>;
}
