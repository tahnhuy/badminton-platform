import { VideoAttachments } from '@/components/common/VideoAttachments';
import type { VideoMedia } from '@/components/common/PrivateVideo';
import { type RefObject, useEffect, useId, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { Check, Globe2, ImagePlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/shared/utils/cn';
import { nameInitial } from '@/shared/utils/name-initial';
import { useReturnFocus } from '@/shared/hooks/use-return-focus';
import { socialApi } from '../api';
import type { PostBackground, PostCard, PostPayload } from '../types';
import type { RecruitmentDraft } from '../../matchmaking/types/recruitment';
import type { SkillLevel } from '../../matchmaking/types/matchmaking';
import { socialError } from '../utils';
import { useOwnPlayerProfile } from '../../player/profile/profile-context';
import { postBackgrounds, backgroundClass } from './post-backgrounds';
import { Notice } from './SocialUi';
import { RecruitmentComposer } from '../../matchmaking/components/RecruitmentComposer';
import type { PlayerProfile } from '@/features/player/profile/profile-api';

const control = 'h-11 rounded-lg bg-card px-3 text-sm motion-safe:focus-visible:translate-y-0';
const hint = 'text-xs leading-5 text-muted-foreground';

function Field({ id, label, children, className }: { id: string; label: string; children: ReactNode; className?: string }) {
  return <div className={cn('flex min-w-0 flex-col gap-1.5', className)}><Label htmlFor={id} className="text-xs font-semibold text-muted-foreground">{label}</Label>{children}</div>;
}
type ComposerProps = { initialBackground?: PostBackground | null; type: PostCard['type']; post?: PostCard; skills: SkillLevel[]; onClose: () => void; onSaved: (post: PostCard) => void };
export function PostComposer(props: ComposerProps) {
  return props.type === 'MATCH_FINDING' && !props.post ? <RecruitmentComposer skills={props.skills} onClose={props.onClose} onSaved={props.onSaved} /> : <PostContentComposer {...props} />;
}
function PostContentComposer({ type, post, onClose, onSaved, initialBackground = null }: ComposerProps) {
  const { profile } = useOwnPlayerProfile();
  const [background, setBackground] = useState<PostBackground | null>(post ? post.background ?? null : initialBackground);
  const [body, setBody] = useState(post?.body ?? ''); const [title, setTitle] = useState(post?.title ?? '');
  const [files, setFiles] = useState<File[]>([]); const [kept, setKept] = useState(post?.images ?? []);
  const [videos, setVideos] = useState<File[]>([]);
  const [keptVideos, setKeptVideos] = useState<VideoMedia[]>(post?.videos ?? []);
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const submitting = useRef(false);
  const request = useRef<{ signature: string; files: File[]; key: string } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const id = useId(); const returnFocus = useReturnFocus();
  useEffect(() => { const urls = files.map(file => URL.createObjectURL(file)); setPreviews(urls); return () => urls.forEach(url => URL.revokeObjectURL(url)); }, [files]);
  const addImages = (incoming: File[]) => {
    if (videos.length + keptVideos.length) { setError('Bỏ video trước khi thêm ảnh.'); return; }
    if (incoming.length + files.length + kept.length > 4) { setError('Mỗi bài viết có tối đa 4 ảnh.'); return; }
    if (incoming.some(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024)) { setError('Chọn ảnh JPEG, PNG hoặc WebP, mỗi ảnh tối đa 5MB.'); return; }
    setBackground(null);
    setFiles(current => [...current, ...incoming]); setError('');
  };
  const save = async (publish: boolean) => {
    if (submitting.current) return;
    if (type === 'FREE' && !body.trim() && files.length + kept.length + videos.length + keptVideos.length === 0) { setError('Nhập nội dung hoặc thêm ảnh/video trước khi đăng.'); return; }
    submitting.current = true; setBusy(true); setError('');
    try {
      let saved: PostCard = await persistPostDraft(post, body, type, background, title, kept, files, publish, undefined, request, videos, keptVideos);
      onSaved(saved);
    } catch (reason) { setError(socialError(reason)); }
    finally { submitting.current = false; setBusy(false); }
  };
  const removeButton = 'absolute right-1 top-1 flex size-7 items-center justify-center rounded-full bg-card text-foreground shadow-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
  return <Dialog open onOpenChange={open => { if (!open && !busy) onClose(); }}>
    <DialogContent overlayClassName="z-130" onOpenAutoFocus={event => { if (type === 'FREE') { event.preventDefault(); heading.current?.focus(); } }} closeDisabled={busy} className="z-140 max-h-[92dvh] max-w-xl overflow-y-auto p-4 sm:p-6" aria-describedby={undefined} onCloseAutoFocus={returnFocus}>
      <DialogTitle ref={heading} tabIndex={-1} className="mb-5 outline-none">{post ? 'Chỉnh sửa bài viết' : type === 'FREE' ? 'Tạo bài viết' : 'Tạo bài tìm kèo'}</DialogTitle>
      <form className="flex flex-col gap-5" onSubmit={e => { e.preventDefault(); void save(true); }}>
        <fieldset disabled={busy} className="min-w-0 disabled:opacity-75"><div className="min-w-0"><div className="flex min-w-0 flex-col gap-4">
          {renderPostContentFields(type, profile, id, title, setTitle, background, addImages, body, setBody, setBackground, files, kept, previews, removeButton, setKept, setFiles, videos.length + keptVideos.length > 0)}
          {type !== 'TOURNAMENT_RESULT' && <VideoAttachments files={videos} kept={keptVideos} onKeepChange={setKeptVideos} onError={setError} blocked={files.length + kept.length > 0} onChange={next => { setVideos(next); if (next.length) setBackground(null); setError(''); }} />}
        </div></div></fieldset>
        {error && <Notice error>{error}</Notice>}{busy && <p role="status" className="text-sm text-muted-foreground">Đang lưu bài viết…</p>}
        <PostSubmitControls
  type={type}
  videoCount={videos.length + keptVideos.length}
  busy={busy}
  onClose={onClose}
  creatingMatch={false}
  save={save}
  body={body}
  files={files}
  kept={kept}
  post={post}
/>
      </form>
    </DialogContent>
  </Dialog>;
}

type PostSubmitControlsProps = {
  videoCount: number;
  type: string;
  busy: boolean;
  onClose: () => void;
  creatingMatch: boolean;
  save: (publish: boolean) => Promise<void>;
  body: string;
  files: File[];
  kept: { id: number; url: string; position: number; }[];
  post: PostCard | undefined;
};

function PostSubmitControls({
  videoCount,
  type,
  busy,
  onClose,
  creatingMatch,
  save,
  body,
  files,
  kept,
  post,
}: PostSubmitControlsProps) {
  return <div className={cn(type === 'FREE' && '[&>button:last-child]:flex-1', 'flex flex-wrap justify-end gap-2 border-t border-border pt-4')}><Button variant="ghost" className="h-11" type="button" disabled={busy} onClick={onClose}>Hủy</Button>{creatingMatch && <Button variant="outline" className="h-11" type="submit" disabled={busy} onClick={e => { e.preventDefault(); if (e.currentTarget.form?.reportValidity()) void save(false); } }>Tạo kèo chưa công khai</Button>}<Button className="h-11" disabled={busy || (type === 'FREE' && !body.trim() && files.length + kept.length + videoCount === 0)} type="submit">{busy ? 'Đang lưu…' : post ? 'Lưu thay đổi' : type === 'FREE' ? 'Đăng' : 'Đăng lên bảng tin'}</Button></div>;
}

function renderPostContentFields(
  type: string,
  profile: PlayerProfile | null,
  id: string,
  title: string,
  setTitle: Dispatch<SetStateAction<string>>,
  background: PostBackground | null,
  addImages: (incoming: File[]) => void,
  body: string,
  setBody: Dispatch<SetStateAction<string>>,
  setBackground: Dispatch<SetStateAction<PostBackground | null>>,
  files: File[],
  kept: { id: number; url: string; position: number; }[],
  previews: string[],
  removeButton: string,
  setKept: Dispatch<SetStateAction<{ id: number; url: string; position: number; }[]>>,
  setFiles: Dispatch<SetStateAction<File[]>>,
  hasVideos: boolean,

) {
  return <section className={cn('flex min-w-0 flex-col gap-4', type === 'MATCH_FINDING' && 'rounded-2xl border border-border p-4 sm:p-5')}>
    {type === 'FREE' && <div className="flex items-center gap-3 border-t border-border pt-4"><span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">{nameInitial(profile?.fullName)}</span><div><p className="text-sm font-semibold">{profile?.fullName ?? 'Bạn'}</p><span className="mt-1 inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs font-medium"><Globe2 aria-hidden="true" className="size-3" />Công khai</span></div></div>}
    {type === 'MATCH_FINDING' && <Field id={`${id}-title`} label="Tiêu đề (không bắt buộc)"><Input id={`${id}-title`} className={control} maxLength={120} value={title} onChange={e => setTitle(e.target.value)} placeholder="Đặt tên cho buổi chơi của bạn" /></Field>}
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={`${id}-body`} className="sr-only">{type === 'FREE' ? 'Nội dung chia sẻ' : 'Mô tả'}</Label>
      <div className={cn('flex min-w-0 items-center rounded-2xl', background && backgroundClass(background))}>
        <Textarea id={`${id}-body`} rows={background ? 3 : 5}
          onPaste={event => { const images = Array.from(event.clipboardData.files).filter(file => file.type.startsWith('image/')); if (images.length) { event.preventDefault(); addImages(images); } } } maxLength={2000} value={body}
          onChange={e => { setBody(e.target.value); if ([...e.target.value].length > 300) setBackground(null); } }
          className={cn('resize-none border-0 bg-transparent p-3 text-lg shadow-none focus-visible:ring-0', background ? 'min-h-72 py-16 text-center text-2xl font-bold leading-relaxed text-white placeholder:text-white/75 sm:text-3xl' : 'min-h-40')}
          placeholder="Bạn muốn chia sẻ điều gì hôm nay?" />
      </div>
      {type === 'FREE' && <><div role="group" aria-label="Chọn nền bài viết" className="flex flex-wrap items-center gap-2 p-1">
        <button type="button" aria-label="Không dùng nền" aria-pressed={!background} className={cn('flex size-10 items-center justify-center rounded-lg border-2 bg-card text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring', !background ? 'border-primary' : 'border-border')} onClick={() => setBackground(null)}>Aa</button>
        {postBackgrounds.map(item => <button key={item.id} type="button" aria-label={`Nền ${item.label}`} aria-pressed={background === item.id}
          disabled={hasVideos || files.length + kept.length > 0 || [...body].length > 300}
          className={cn('flex size-10 items-center justify-center rounded-lg border-2 outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-35', item.className, background === item.id ? 'border-foreground ring-2 ring-ring' : 'border-transparent')}
          onClick={() => setBackground(item.id)}>{background === item.id ? <Check aria-hidden="true" className="size-5" /> : <span className="text-sm font-bold">Aa</span>}</button>)}
      </div><small className={hint}>{hasVideos || files.length + kept.length ? 'Bài có ảnh hoặc video dùng nền thường.' : 'Nền mẫu dành cho bài chữ tối đa 300 ký tự.'}</small></>}
      <small className={cn(hint, 'self-end')}>{[...body].length}/{background ? 300 : 2000} ký tự</small>
    </div>
    {(!!kept.length || !!previews.length) && <div className="flex flex-wrap gap-2">
      {kept.map(image => <div key={image.id} className="relative size-25"><img className="size-full rounded-lg object-cover" src={image.url} alt="Ảnh đã đăng" /><button type="button" className={removeButton} aria-label="Bỏ ảnh đã đăng" onClick={() => setKept(current => current.filter(item => item.id !== image.id))}><X aria-hidden="true" className="size-4" /></button></div>)}
      {previews.map((url, index) => <div key={url} className="relative size-25"><img className="size-full rounded-lg object-cover" src={url} alt={files[index]?.name ?? 'Ảnh mới'} /><button type="button" className={removeButton} aria-label={`Bỏ ảnh ${files[index]?.name}`} onClick={() => setFiles(current => current.filter((_, i) => i !== index))}><X aria-hidden="true" className="size-4" /></button></div>)}
    </div>}
    <div className="flex flex-col items-start gap-1.5">
      <label className="relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold hover:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"><ImagePlus aria-hidden="true" className="size-4 text-primary" />Thêm ảnh
        <input type="file" className="absolute inset-0 cursor-pointer opacity-0" accept="image/jpeg,image/png,image/webp" multiple onChange={e => { addImages(Array.from(e.target.files ?? [])); e.target.value = ''; } } /></label>
      <small className={hint}>Tối đa 4 ảnh JPEG/PNG/WebP, mỗi ảnh ≤ 5MB. Không đính kèm tài liệu.</small>
    </div>
  </section>;
}

async function persistPostDraft(
  post: PostCard | undefined,
  body: string,
  type: string,
  background: PostBackground | null,
  title: string,
  kept: { id: number; url: string; position: number; }[],
  files: File[],
  publish: boolean,
  recruitment: RecruitmentDraft | undefined,
  request: RefObject<{ signature: string; files: File[]; key: string; } | null>,
  videos: File[],
  keptVideos: VideoMedia[],

) {
  let saved: PostCard;
  if (post) saved = await socialApi.edit(post.id, { body, ...(type === 'FREE' ? { background } : {}), ...(type === 'MATCH_FINDING' ? { title } : {}), keepImageIds: kept.map(image => image.id), keepVideoIds: keptVideos.map(video => video.id) }, files, videos);
  else {
    const initial = { type, body, ...(type === 'FREE' ? { background } : {}), ...(type === 'MATCH_FINDING' ? { title, publish, recruitment } : {}) };
    const signature = JSON.stringify(initial);
    if (!request.current || request.current.signature !== signature || request.current.files.length !== files.length + videos.length || [...files, ...videos].some((file, i) => file !== request.current!.files[i])) request.current = { signature, files: [...files, ...videos], key: crypto.randomUUID() };
    saved = await socialApi.create({ ...initial, clientRequestId: request.current.key } as PostPayload, files, videos);
  }
  return saved;
}
