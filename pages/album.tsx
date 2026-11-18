import Image from 'next/image'
import Layout from '../components/Layouts/Default'
import albumImage from '../public/levy.jpg'
import partnerPlaceholder from '../public/oas-yhteistyokumppani.jpeg'

const partnerLogos = [
  {
    image: partnerPlaceholder,
    alt: 'Musta se vares -levyn yhteistyökuvitus, paikkamerkki kumppanin logolle',
  },
]

export default function Album() {
  return (
    <Layout
      pageTitle="Musta se vares"
      pageDescription="Tutustu Orivesi All Starsin uuteen Musta se vares -albumiin ja levyn yhteistyökumppaneihin."
      pageImage={`https://orivesiallstars.com${albumImage.src}`}
      pageUrl="/album"
    >
      <section
        aria-labelledby="album-title"
        className="container py-10 md:py-14 text-center font-work text-secondary-600"
      >
        <p className="font-semibold">Orivesi All Stars</p>
        <h1
          id="album-title"
          className="mt-3 font-sketch text-4xl leading-tight tracking-normal text-accent-600 sm:text-5xl md:text-6xl"
        >
          Musta se vares
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed">
          Musta se vares on Orivesi All Starsin uusi albumi. Suomen suurimman
          pelimanniorkesterin kansanmusiikki soi yhteisen soittamisen ilosta.
        </p>
        <Image
          src={albumImage}
          alt="Orivesi All Starsin levyjä"
          priority
          sizes="(max-width: 640px) 100vw, 672px"
          className="mx-auto mt-8 h-auto max-h-[480px] w-full max-w-2xl object-contain"
        />
      </section>

      <section
        aria-labelledby="partners-title"
        className="border-t border-secondary-500/10 bg-white py-10 md:py-14"
      >
        <div className="container text-center font-work text-secondary-600">
          <h2
            id="partners-title"
            className="break-words font-sketch text-3xl leading-tight tracking-normal sm:text-4xl"
          >
            Yhteistyökumppanit
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed">
            Kiitos kaikille levyn tekemistä tukeneille yhteistyökumppaneille.
          </p>
          <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {partnerLogos.map((partner) => (
              <li key={partner.image.src} className="flex items-center justify-center">
                <Image
                  src={partner.image}
                  alt={partner.alt}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="h-48 w-full object-contain"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Layout>
  )
}