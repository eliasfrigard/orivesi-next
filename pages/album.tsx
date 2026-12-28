import md from 'markdown-it'
import type { GetStaticProps, InferGetStaticPropsType } from 'next'
import Image from 'next/image'
import Layout from '../components/Layouts/Default'
import { getAlbumPage, type AlbumPage } from '../utils/albumPage'

const markdown = md()
const releaseHeadingClass = 'break-words font-sketch text-3xl leading-tight tracking-normal sm:text-4xl'

function AlbumText({ text, className }: { text: string; className: string }) {
  if (!text) return null
  return (
    <div
      className={`prose mx-auto max-w-2xl leading-relaxed text-inherit ${className}`}
      dangerouslySetInnerHTML={{ __html: markdown.render(text) }}
    />
  )
}

function ReleaseBody({
  release,
  featured = false,
}: {
  release: AlbumPage['releases'][number]
  featured?: boolean
}) {
  const { cover, title, text } = release
  return (
    <>
      <AlbumText
        text={text}
        className={`mt-5 text-left text-lg sm:text-center${featured ? ' max-sm:order-last' : ''}`}
      />
      {cover && (
        <Image
          src={cover.src}
          alt={cover.alternativeText || `${title} - levyn kansi`}
          width={cover.width}
          height={cover.height}
          priority={featured}
          sizes="(max-width: 640px) 100vw, 672px"
          className={`mx-auto mt-8 h-auto max-h-[480px] w-full max-w-2xl object-contain${featured ? ' max-sm:mt-5' : ''}`}
        />
      )}
    </>
  )
}

export default function Album({ album }: InferGetStaticPropsType<typeof getStaticProps>) {
  const [featured, ...otherReleases] = album.releases
  const featuredHeading = featured && featured.title !== album.title ? featured.title : null

  return (
    <Layout
      pageTitle={album.title}
      pageDescription={album.metaDescription}
      pageImage={featured?.cover?.src}
      pageUrl="/album"
    >
      <section
        aria-labelledby="album-title"
        className="container py-10 md:py-14 text-center font-work text-secondary-600"
      >
        {album.kicker && <p className="font-semibold">{album.kicker}</p>}
        <h1
          id="album-title"
          className="mt-3 break-words font-sketch text-4xl leading-tight tracking-normal text-accent-600 sm:text-5xl md:text-6xl"
        >
          {album.title}
        </h1>
        <AlbumText text={album.intro} className="mt-5 text-lg" />
        {featured && (
          <div className={`max-sm:flex max-sm:flex-col${featuredHeading ? ' mt-8' : ''}`}>
            {featuredHeading && <h2 className={releaseHeadingClass}>{featuredHeading}</h2>}
            <ReleaseBody release={featured} featured />
          </div>
        )}
      </section>

      {(album.partners.length > 0 || album.partnersIntro) && (
        <section
          aria-labelledby="partners-title"
          className="border-t border-secondary-500/10 bg-white py-10 md:py-14"
        >
          <div className="container text-center font-work text-secondary-600">
            <h2
              id="partners-title"
              className="break-words font-sketch text-3xl leading-tight tracking-normal sm:text-4xl"
            >
              {album.partnersTitle}
            </h2>
            <AlbumText text={album.partnersIntro} className="mt-4" />
            {album.partners.length > 0 && (
              <ul className="mt-8 grid grid-cols-1 gap-4 min-[375px]:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                {album.partners.map(({ id, name, logo }) => (
                  <li key={id} className="flex items-center justify-center">
                    <Image
                      src={logo.src}
                      alt={name}
                      width={logo.width}
                      height={logo.height}
                      sizes="(min-width: 1024px) 33vw, (min-width: 375px) 50vw, 100vw"
                      className="h-28 w-full object-contain sm:h-48"
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {otherReleases.length > 0 && (
        <section
          aria-label="Muut levyt"
          className="container space-y-10 border-t border-secondary-500/10 py-10 md:py-14 text-center font-work text-secondary-600"
        >
          {otherReleases.map((release) => (
            <article key={release.id} className="border-t border-secondary-500/10 pt-10 first:border-0 first:pt-0">
              <h2 className={releaseHeadingClass}>{release.title}</h2>
              <ReleaseBody release={release} />
            </article>
          ))}
        </section>
      )}
    </Layout>
  )
}

export const getStaticProps: GetStaticProps<{ album: AlbumPage }> = async () => {
  const album = await getAlbumPage()

  return album
    ? { props: { album }, revalidate: 60 }
    : { notFound: true, revalidate: 60 }
}