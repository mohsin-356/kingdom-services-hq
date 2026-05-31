import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name:  process.env.CLOUDINARY_CLOUD_NAME,
  api_key:     process.env.CLOUDINARY_API_KEY,
  api_secret:  process.env.CLOUDINARY_API_SECRET,
})

export { cloudinary }

export async function uploadImage(
  file: string,
  folder: string = 'kingdom-come',
  options: any = {}
) {
  const result = await cloudinary.uploader.upload(file, {
    folder: `kingdom-come/${folder}`,
    transformation: [{ quality: 'auto', fetch_format: 'auto' }],
    ...options,
  })
  return {
    public_id: result.public_id,
    url: result.secure_url,
    thumbnail_url: cloudinary.url(result.public_id, {
      width: 400, height: 300, crop: 'fill', quality: 'auto', fetch_format: 'auto'
    }),
  }
}

export async function deleteImage(public_id: string) {
  return cloudinary.uploader.destroy(public_id)
}
