import { Metadata } from 'next'
import Link from 'next/link'
import CTA from '@/components/CTA'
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

const TREATMENT_LINKS = [
  { label: 'Wisdom teeth removal', href: '/service/wisdom-teeth-removal' },
  { label: 'Tooth extractions', href: '/service/tooth-extractions' },
  { label: 'Dental implants', href: '/service/dental-implants' },
]

export default function Page() {
  return (
    <>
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

        <div className="mx-auto mt-16 max-w-3xl">
          <h2 className="font-serif text-2xl font-medium text-header-text sm:text-3xl">
            Before you apply
          </h2>
          <BodyText className="mt-4 leading-relaxed text-body-text">
            Before treatment begins, you receive a written, itemized statement of fees for the care
            your surgeon recommends. Use it to check what your insurance may cover and how much you
            may want to finance. For an implant, ask your restorative dentist whether the crown is
            billed separately.
          </BodyText>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
            {TREATMENT_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="font-semibold text-primary-teal underline underline-offset-4"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
    <CTA />
    </>
  )
}
