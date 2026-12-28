import Link from 'next/link'
import { ButtonFace } from '@/components/ui/ButtonFace'
import { getTexts } from '@/lib/data'

/** Missing-page screen. All of its text is edited in Site settings → Interface texts. */
export default async function NotFound() {
  const t = await getTexts()
  return (
    <section className="bg-soft pb-24 pt-40 lg:pt-52">
      <div className="wrap text-center">
        {t.notFoundCode && <p className="font-head text-8xl font-semibold tracking-tight text-accent lg:text-9xl">{t.notFoundCode}</p>}
        {t.notFoundHeading && <h1 className="h-lg mt-4">{t.notFoundHeading}</h1>}
        {t.notFoundText && <p className="lead mx-auto mt-4 max-w-md">{t.notFoundText}</p>}
        {t.notFoundButton && <Link href="/" className="btn btn-dark mt-8"><ButtonFace label={t.notFoundButton} /></Link>}
      </div>
    </section>
  )
}
