import apiClient from '@/lib/api/client'

export const fetchPresignedUrl = async (filename: string) => {
  const response = await apiClient.post('/presigned-url', { filename })
  return response.data
}

export const uploadImageToS3 = async (presignedUrl: string, file: File) => {
  await fetch(presignedUrl, {
    method: 'PUT',
    body: file,
    headers: {
      'Content-Type': file.type,
    },
  })
}
