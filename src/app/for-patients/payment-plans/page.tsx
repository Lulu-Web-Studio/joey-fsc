import { Metadata } from 'next'
import CherryWidget from '@/components/for-patients/CherryWidget'
import BodyText from '@/components/ui/BodyText'
import HeaderText from '@/components/ui/HeaderText'
import Underline from '@/components/ui/Underline'
import { SITE_COLORS } from '@/config/colors'
import { pageMetadata } from '@/lib/metadata'

export const metadata: Metadata = pageMetadata(
  'Payment Plans & Financing | Facial Surgery Center Trumbull CT',
  'Explore payment plan options through Cherry at The Facial Surgery Center. Approval and terms depend on your application with Cherry.',
  '/for-patients/payment-plans',
)

export default function Page() {
  return (
    <section className="px-6 py-16 pt-44 sm:pt-52">
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 text-center">
          <HeaderText as="h1" className="mb-6 font-serif font-medium text-header-text">
            <Underline color={SITE_COLORS.primaryYellow}>Payment Plans</Underline>
          </HeaderText>
          <BodyText className="mx-auto max-w-3xl leading-relaxed text-body-text">
            We partner with Cherry to offer payment plan options that may help you spread the
            cost of treatment over time. Approval, rates, and terms are set by Cherry and depend
            on your application.
          </BodyText>
        </div>

        <CherryWidget />
      </div>
    </section>
  )
}
