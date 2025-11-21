import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const s3Client = new S3Client({
  region: process.env.REGION_AWS || "us-east-1",
  credentials: {
    accessKeyId: process.env.ACCESS_KEY_ID_AWS || "",
    secretAccessKey: process.env.SECRET_ACCESS_KEY_AWS || "",
  },
});

export async function uploadToS3(params: any) {
  const command = new PutObjectCommand(params);
  const response = await s3Client.send(command);
  return {
    Location: `https://${params.Bucket}.s3.amazonaws.com/${params.Key}`,
    ...response,
  };
}
