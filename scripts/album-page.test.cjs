const assert = require('node:assert/strict')
const { after, before, test } = require('node:test')
const { getAlbumPage } = require('../utils/albumPage.ts')

const apiAddress = 'https://cms.example/api/'
const token = 'album-fixture-token'
const originalAddress = process.env.API_ADDRESS
const originalToken = process.env.ALBUM_API_TOKEN

before(() => {
  process.env.API_ADDRESS = apiAddress
  process.env.ALBUM_API_TOKEN = token
})

after(() => {
  if (originalAddress === undefined) delete process.env.API_ADDRESS
  else process.env.API_ADDRESS = originalAddress
  if (originalToken === undefined) delete process.env.ALBUM_API_TOKEN
  else process.env.ALBUM_API_TOKEN = originalToken
})

const s3ImageUrl = 'https://orivesi-strapi-bucket.s3.eu-north-1.amazonaws.com/image.png'
const media = {
  data: {
    id: 1,
    attributes: { url: s3ImageUrl, width: 240, height: 120, alternativeText: 'Album cover' },
  },
}

function payload(attributes) {
  return {
    data: {
      id: 1,
      attributes: {
        Title: 'Levyt',
        MetaDescription: 'Orivesi All Starsin levyt',
        PartnersTitle: 'Yhteistyökumppanit',
        Releases: [],
        Partners: [],
        ...attributes,
      },
    },
  }
}

test('loads only live content and preserves the editor order and nested images', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.pathname, '/api/album-page')
    assert.equal(url.searchParams.get('publicationState'), 'live')
    assert.equal(url.searchParams.get('populate[Releases][populate][0]'), 'Cover')
    assert.equal(url.searchParams.get('populate[Partners][populate][0]'), 'Logo')
    assert.equal(options.headers.Authorization, `Bearer ${token}`)

    return Response.json(payload({
      Releases: [
        { id: 7, Title: 'First', Cover: media },
        { id: 2, Title: 'Second', Cover: { data: null } },
      ],
      Partners: [{ id: 3, Name: 'Partner', Logo: media }],
    }))
  })

  const album = await getAlbumPage()
  assert.deepEqual(album.releases.map(({ id }) => id), [7, 2])
  assert.deepEqual(album.releases[0].cover, {
    src: s3ImageUrl,
    width: 240,
    height: 120,
    alternativeText: 'Album cover',
  })
  assert.equal(album.releases[1].cover, null)
  assert.equal(album.partners[0].logo.src, s3ImageUrl)
})

test('distinguishes an unpublished single type from infrastructure failures', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => Response.json({ data: null, meta: {} }))

  assert.equal(await getAlbumPage(), null)

  fetchMock.mock.mockImplementation(async () => Response.json({
    data: null,
    error: { status: 404, name: 'NotFoundError' },
  }, { status: 404 }))
  await assert.rejects(getAlbumPage, /HTTP 404/)

  fetchMock.mock.mockImplementation(async () => new Response('Proxy error', { status: 404 }))
  await assert.rejects(getAlbumPage, /HTTP 404/)

  fetchMock.mock.mockImplementation(async () => new Response(null, { status: 403 }))
  await assert.rejects(getAlbumPage, /HTTP 403/)
})

test('rejects CMS-local media that the image optimizer cannot serve', async (t) => {
  const localMedia = {
    data: { ...media.data, attributes: { ...media.data.attributes, url: '/uploads/image.png' } },
  }
  t.mock.method(globalThis, 'fetch', async () => Response.json(payload({
    Releases: [{ id: 1, Title: 'First', Cover: localMedia }],
  })))

  await assert.rejects(getAlbumPage, /Unsupported Levyt image host: Releases.Cover/)
})

test('rejects a partner row without a populated, usable logo', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json(payload({
    Partners: [{ id: 3, Name: 'Partner', Logo: { data: null } }],
  })))

  await assert.rejects(getAlbumPage, /Missing Levyt partner logo/)
})
