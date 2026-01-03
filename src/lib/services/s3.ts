import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY!,
    secretAccessKey: process.env.AWS_SECRET_KEY!,
  },
})

/**
 * Generate a presigned URL for uploading a file to S3
 * @param fileName - The name of the file to upload (must be a PDF)
 * @returns Presigned URL for uploading the file
 * @throws Error if the file is not a PDF
 */
export async function createFileUploadPresignedUrl(fileName: string): Promise<string> {
  const extension = fileName.split('.').pop()
  if (extension?.toLowerCase() !== 'pdf') {
    throw new Error('File must be a PDF')
  }

  const command = new PutObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME!,
    Key: fileName,
  })

  const url = await getSignedUrl(s3Client, command, { expiresIn: 60 })
  return url
}

// Alias for getPresignedUrl to match the expected API
export const getPresignedUrl = createFileUploadPresignedUrl
