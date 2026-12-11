import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageContainer, PageHeader } from '@/components/common/page-layout';
import { Button } from '@/components/ui/button';
import { RecruitmentFees } from '../components/RecruitmentFees';
export function RecruitmentFeesPage() {
  const { requestId } = useParams(); const id = Number(requestId);
  return <PageContainer className="max-w-250"><PageHeader title="Chi phí buổi chơi" description="Theo dõi khoản phải trả, đã thu, hoàn tiền và phần chủ có thể nhận." actions={<Button asChild variant="outline" className="min-h-11"><Link to="/matchmaking/activity"><ArrowLeft aria-hidden="true" />Kèo của tôi</Link></Button>} />{Number.isSafeInteger(id) && id > 0 ? <RecruitmentFees requestId={id} /> : <p role="alert">Đường dẫn buổi chơi không hợp lệ.</p>}</PageContainer>;
}
