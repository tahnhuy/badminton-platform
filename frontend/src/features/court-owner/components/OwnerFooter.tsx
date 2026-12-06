import { BrandedFooter } from '@/components/common/branded-footer';
import { FooterCourtArt } from '@/components/common/community-footer-art';
import { Building2, CalendarDays, CircleDollarSign, Wallet } from 'lucide-react';
import { OWNER_NAV_LINKS } from './owner-nav-links';

/** Owner content shares the Player footer design and keeps the selected facility on every link. */
export function OwnerFooter({ query, facilityName }: { query: string; facilityName?: string }) {
  const links = OWNER_NAV_LINKS.map(link => ({ to: `/owner${link.path}${query}`, label: link.label, Icon: link.icon }));
  const groups = [
    { title: 'Quản lý sân', links: links.filter(link => !link.to.startsWith('/owner/wallet')) },
    { title: 'Tài chính', links: links.filter(link => link.to.startsWith('/owner/wallet')) },
  ];
  const highlights = [
    { to: `/owner/facilities${query}`, title: 'Quản lý cơ sở', description: 'Cập nhật thông tin, hình ảnh và các sân tại cơ sở.', Icon: Building2 },
    { to: `/owner/schedule${query}`, title: 'Lịch đặt & Giám sát', description: 'Theo dõi lịch đặt, xem booking và quản lý khóa sân.', Icon: CalendarDays },
    { to: `/owner/pricing${query}`, title: 'Bảng giá sân', description: 'Thiết lập giá theo sân và từng khoảng thời gian.', Icon: CircleDollarSign },
    { to: `/owner/wallet${query}`, title: 'Ví & thu nhập', description: 'Theo dõi số dư, thu nhập và giao dịch của bạn.', Icon: Wallet },
  ];
  return <BrandedFooter homePath={`/owner${query}`}
    heading={<>Quản lý sân <span className="text-primary">hiệu quả.</span><br />Kết nối cùng cộng đồng.</>}
    description="Quản lý cơ sở, lịch đặt, bảng giá và thu nhập trong cùng một nơi. Đồng hành cùng cộng đồng cầu lông SmashPro."
    badge={{ label: 'Không gian dành cho Chủ sân', Icon: Building2 }} highlights={highlights} groups={groups}
    linksLabel="Liên kết chân trang chủ sân"
    aside={{ title: 'Cơ sở của bạn', description: facilityName ? `Cập nhật thông tin, hình ảnh và tiện ích của ${facilityName} để người chơi dễ tìm và chọn sân.` : 'Thêm cơ sở và giới thiệu thông tin sân đến cộng đồng người chơi SmashPro.', to: `/owner/facilities${query}`, label: facilityName ? 'Quản lý cơ sở đang chọn' : 'Thêm cơ sở', Icon: Building2 }}
    art={<FooterCourtArt />} artCaption="CÙNG XÂY DỰNG ĐIỂM HẸN." slogan="Chung đam mê. Cùng phát triển." compact />;
}
