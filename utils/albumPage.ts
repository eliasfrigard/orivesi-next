type Fields = Record<string, unknown>

function isRecord(value: unknown): value is Fields {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function record(value: unknown, field: string): Fields {
  if (!isRecord(value)) throw new Error(`Invalid Levyt field: ${field}`)
  return value
}

function requiredText(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`Invalid Levyt field: ${field}`)
  }
  return value.trim()
}

function optionalText(value: unknown, field: string): string {
  if (value === null || value === undefined) return ''
  if (typeof value !== 'string') throw new Error(`Invalid Levyt field: ${field}`)
  return value.trim()
}

function positiveInteger(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`Invalid Levyt field: ${field}`)
  }
  return value
}

function componentRows(value: unknown, field: string): Fields[] {
  if (!Array.isArray(value)) throw new Error(`Invalid Levyt field: ${field}`)
  return value.map((row) => record(row, `${field} entry`))
}

function readImage(value: unknown, field: string, apiAddress: URL) {
  const { data } = record(value, field)
  if (data === null) return null
  const { attributes } = record(data, `${field}.data`)
  const image = record(attributes, `${field}.attributes`)
  const url = new URL(requiredText(image.url, `${field}.url`), apiAddress)
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error(`Invalid Levyt image protocol: ${field}`)
  }

  return {
    src: url.href,
    width: positiveInteger(image.width, `${field}.width`),
    height: positiveInteger(image.height, `${field}.height`),
    alternativeText: optionalText(image.alternativeText, `${field}.alternativeText`),
  }
}

function parseAlbumPage(payload: unknown, apiAddress: URL) {
  const { data } = record(payload, 'response')
  const page = record(record(data, 'data').attributes, 'attributes')

  return {
    kicker: optionalText(page.Kicker, 'Kicker'),
    title: requiredText(page.Title, 'Title'),
    intro: optionalText(page.Intro, 'Intro'),
    metaDescription: requiredText(page.MetaDescription, 'MetaDescription'),
    releases: componentRows(page.Releases, 'Releases').map((release) => ({
      id: positiveInteger(release.id, 'Releases.id'),
      title: requiredText(release.Title, 'Releases.Title'),
      text: optionalText(release.Text, 'Releases.Text'),
      cover: readImage(release.Cover, 'Releases.Cover', apiAddress),
    })),
    partnersTitle: requiredText(page.PartnersTitle, 'PartnersTitle'),
    partnersIntro: optionalText(page.PartnersIntro, 'PartnersIntro'),
    partners: componentRows(page.Partners, 'Partners').map((partner) => {
      const logo = readImage(partner.Logo, 'Partners.Logo', apiAddress)
      if (!logo) throw new Error('Missing Levyt partner logo')

      return {
        id: positiveInteger(partner.id, 'Partners.id'),
        name: requiredText(partner.Name, 'Partners.Name'),
        logo,
      }
    }),
  }
}

export type AlbumPage = ReturnType<typeof parseAlbumPage>

export async function getAlbumPage(): Promise<AlbumPage | null> {
  const apiAddress = process.env.API_ADDRESS
  const token = process.env.ALBUM_API_TOKEN
  if (!apiAddress || !token) throw new Error('Missing Levyt Strapi API configuration')

  const url = new URL(`${apiAddress.replace(/\/+$/, '')}/album-page`)
  url.search = new URLSearchParams({
    publicationState: 'live',
    'populate[Releases][populate][0]': 'Cover',
    'populate[Partners][populate][0]': 'Logo',
  }).toString()

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  })

  if (response.status === 404 && response.headers.get('content-type')?.includes('application/json')) {
    const body: unknown = await response.json()
    // Strapi v4 returns this envelope when the single type has no live entry.
    if (isRecord(body) && body.data === null && isRecord(body.error) &&
      body.error.name === 'NotFoundError' && body.error.status === 404) {
      return null
    }
  }
  if (!response.ok) throw new Error(`Levyt Strapi request failed (HTTP ${response.status})`)

  return parseAlbumPage(await response.json(), url)
}
