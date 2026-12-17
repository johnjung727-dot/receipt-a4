import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  HelpCircle,
  LayoutGrid,
  Lightbulb,
  Upload,
} from "lucide-react";
import { FAQ_ITEMS } from "@/config/site";

export function GuideSection() {
  return (
    <div className="no-print space-y-12 py-6">
      {/* Step-by-step guide */}
      <section aria-labelledby="guide-heading">
        <div className="mb-6">
          <h2
            id="guide-heading"
            className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
          >
            3단계로 끝내는 영수증 A4 증빙 정리
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            별도 프로그램 설치나 엑셀 이미지 크기 맞추기 없이 1분 만에 제출용 PDF를 완성하세요.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-brand-600">
              <Upload className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">1. 사진 다중 업로드</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              스마트폰으로 촬영한 영수증 JPG, PNG, WebP 이미지를 한 번에 끌어다 놓으세요.
              삐뚤어진 영수증은 90° 회전 버튼으로 바로잡고 드래그로 순서를 바꿀 수 있습니다.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">2. 그리드 선택 및 합산</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              A4 1장당 1·2·4·6·8·9장 배치를 선택하면 자동으로 페이지가 분할됩니다.
              상호명과 금액, 카테고리를 입력하면 전체 합계와 카테고리별 소계가 자동 계산됩니다.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <FileText className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">3. PDF·이미지·인쇄 출력</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              합계 요약표를 마지막 페이지 하단이나 별지로 붙여 고해상도 PDF로 저장하세요.
              개별 페이지 PNG/JPG 저장과 브라우저 깔끔한 A4 바로 인쇄도 지원합니다.
            </p>
          </div>
        </div>
      </section>

      {/* Grid layout recommendation table */}
      <section
        aria-labelledby="grid-guide-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="mb-4 flex items-center gap-2">
          <LayoutGrid className="h-5 w-5 text-brand-600" />
          <h2 id="grid-guide-heading" className="text-lg font-bold text-slate-900 sm:text-xl">
            상황별 A4 배치 개수 추천 기준
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-xs font-bold text-slate-600">
                <th className="border border-slate-200 px-3 py-2.5">배치 개수</th>
                <th className="border border-slate-200 px-3 py-2.5">그리드</th>
                <th className="border border-slate-200 px-3 py-2.5">추천 용도</th>
                <th className="border border-slate-200 px-3 py-2.5">가독성 포인트</th>
              </tr>
            </thead>
            <tbody className="text-slate-600">
              <tr>
                <td className="border border-slate-200 px-3 py-2.5 font-semibold text-slate-900">
                  1~2장
                </td>
                <td className="border border-slate-200 px-3 py-2.5">1×1 / 1×2</td>
                <td className="border border-slate-200 px-3 py-2.5">
                  A4 견적서·거래명세서·긴 마트 영수증
                </td>
                <td className="border border-slate-200 px-3 py-2.5">
                  품목별 단가·세부 내역까지 원본 수준으로 확인 가능
                </td>
              </tr>
              <tr className="bg-blue-50/40">
                <td className="border border-slate-200 px-3 py-2.5 font-semibold text-brand-700">
                  4장 (기본 권장)
                </td>
                <td className="border border-slate-200 px-3 py-2.5">2×2</td>
                <td className="border border-slate-200 px-3 py-2.5">
                  회사 법인카드 정산·출장비 증빙
                </td>
                <td className="border border-slate-200 px-3 py-2.5">
                  승인번호·부가세·상호명이 가장 안정적으로 식별됨
                </td>
              </tr>
              <tr>
                <td className="border border-slate-200 px-3 py-2.5 font-semibold text-slate-900">
                  6장
                </td>
                <td className="border border-slate-200 px-3 py-2.5">2×3</td>
                <td className="border border-slate-200 px-3 py-2.5">
                  월말 식대·교통비 영수증이 15~30장일 때
                </td>
                <td className="border border-slate-200 px-3 py-2.5">
                  용지 절약과 가독성의 균형이 좋은 실무 표준 배치
                </td>
              </tr>
              <tr>
                <td className="border border-slate-200 px-3 py-2.5 font-semibold text-slate-900">
                  8~9장
                </td>
                <td className="border border-slate-200 px-3 py-2.5">2×4 / 3×3</td>
                <td className="border border-slate-200 px-3 py-2.5">
                  주차·편의점 소액 영수증 대량 아카이빙
                </td>
                <td className="border border-slate-200 px-3 py-2.5">
                  합계 요약 별지 페이지를 함께 출력해 식별성 보완 권장
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Common rejection cases & Checklist */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div
          aria-labelledby="rejection-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <h2 id="rejection-heading" className="text-lg font-bold text-slate-900">
              경비 정산에서 자주 반려되는 실수 TOP 5
            </h2>
          </div>
          <ol className="space-y-3 text-sm leading-relaxed text-slate-600">
            <li className="rounded-lg bg-slate-50 px-3.5 py-2.5">
              <strong className="text-slate-900">1. 금액·승인번호가 잘린 사진:</strong> 영수증 상단
              상호명부터 하단 합계·승인번호까지 여백을 두고 정면에서 촬영해야 합니다.
            </li>
            <li className="rounded-lg bg-slate-50 px-3.5 py-2.5">
              <strong className="text-slate-900">2. 흐려진 감열지 영수증:</strong> 시간이 지나
              잉크가 날아간 영수증은 재발급이 어려우니 수령 당일 사진으로 저장해 두세요.
            </li>
            <li className="rounded-lg bg-slate-50 px-3.5 py-2.5">
              <strong className="text-slate-900">3. 카드 주문서와 매출전표 혼동:</strong> 식당에서
              받는 주문내역서(간이표)는 적격증빙이 아닙니다. 반드시 결제 승인 내역이 담긴 매출전표를
              첨부하세요.
            </li>
            <li className="rounded-lg bg-slate-50 px-3.5 py-2.5">
              <strong className="text-slate-900">4. 지출 목적·참석자 메모 누락:</strong> 식대·접대비·회의비는
              메모란에 목적과 참석 인원을 간단히 남겨 두면 재무팀 확인이 빠릅니다.
            </li>
            <li className="rounded-lg bg-slate-50 px-3.5 py-2.5">
              <strong className="text-slate-900">5. 제출 금액과 합계 불일치:</strong> PDF를 뽑기 전
              오른쪽 미리보기의 합계 요약표와 실제 정산 신청 금액이 일치하는지 대조하세요.
            </li>
          </ol>
        </div>

        <div
          aria-labelledby="checklist-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-4 flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-emerald-600" />
            <h2 id="checklist-heading" className="text-lg font-bold text-slate-900">
              제출 전 영수증 증빙 최종 체크리스트
            </h2>
          </div>
          <ul className="space-y-3 text-sm leading-relaxed text-slate-600">
            <li className="flex items-start gap-2.5 rounded-lg bg-emerald-50/50 px-3.5 py-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>상단 문서 헤더에 정확한 <strong>제목·부서·작성자·제출일</strong>을 입력했나요?</span>
            </li>
            <li className="flex items-start gap-2.5 rounded-lg bg-emerald-50/50 px-3.5 py-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>가로·거꾸로 찍힌 영수증을 <strong>90° 회전</strong>으로 바로잡았나요?</span>
            </li>
            <li className="flex items-start gap-2.5 rounded-lg bg-emerald-50/50 px-3.5 py-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>모든 영수증의 <strong>거래일자·상호명·공급가액/합계</strong>가 선명히 보이나요?</span>
            </li>
            <li className="flex items-start gap-2.5 rounded-lg bg-emerald-50/50 px-3.5 py-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span><strong>검색/필터</strong>가 풀린 전체 상태로 PDF·인쇄를 생성했나요?</span>
            </li>
            <li className="flex items-start gap-2.5 rounded-lg bg-emerald-50/50 px-3.5 py-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>적격증빙(카드전표·현금영수증·세금계산서) 기준과 원본 보관 의무를 확인했나요?</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Tax / Expense tips */}
      <section
        aria-labelledby="tips-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="mb-4 flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-amber-500" />
          <h2 id="tips-heading" className="text-lg font-bold text-slate-900 sm:text-xl">
            경비 정산·세무 증빙 정리 실무 팁
          </h2>
        </div>

        <div className="grid gap-4 text-sm leading-relaxed text-slate-600 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <h3 className="font-bold text-slate-900">날짜순·카테고리순 배치하기</h3>
            <p className="mt-1">
              회계 담당자가 검토하기 쉽도록 결제 날짜 순서대로 정렬하거나 식대·교통비·사무용품 등
              카테고리별로 묶어 출력하면 반려와 재확인 시간을 크게 줄일 수 있습니다.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <h3 className="font-bold text-slate-900">적격증빙과 간이영수증 구분하기</h3>
            <p className="mt-1">
              사업자 세무 신고 시 신용카드 매출전표, 현금영수증(지출증빙용), 세금계산서가
              기본 적격증빙으로 인정됩니다. 간이영수증은 일정 금액 기준 초과 시 가산세 등이
              발생할 수 있으니 세무 담당자 기준을 먼저 확인하세요.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <h3 className="font-bold text-slate-900">감열지 영수증은 즉시 디지털화</h3>
            <p className="mt-1">
              일반 종이 영수증(감열지)은 지갑 마찰이나 열에 약해 글자가 쉽게 지워집니다.
              수령 즉시 밝은 곳에서 그림자 없이 촬영해 월별 PDF로 묶어 보관하면 안전합니다.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <h3 className="font-bold text-slate-900">원본 보관 의무 별도 확인</h3>
            <p className="mt-1">
              이 도구는 제출·검토용 사본 정리 보조 도구입니다. 세법상 적격증빙 인정 요건과 원본
              보관 기간(통상 5년 등)은 소속 기관 규정 및 세무 전문가 기준에 따라 준수하세요.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-heading">
        <div className="mb-5 flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-brand-600" />
          <h2
            id="faq-heading"
            className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
          >
            자주 묻는 질문 (FAQ)
          </h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.question}
              className="group rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900">
                <span>{item.question}</span>
                <span className="shrink-0 text-slate-400 transition-transform group-open:rotate-180">
                  ▾
                </span>
              </summary>
              <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-600">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
