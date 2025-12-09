"use server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { isAuthorized } from "@/libs/isAuthorized";

const s3Client = new S3Client({
    region: process.env.REGION_AWS!,
    credentials: {
        accessKeyId: process.env.ACCESS_KEY_ID_AWS!,
        secretAccessKey: process.env.SECRET_ACCESS_KEY_AWS!,
    },
});

const acceptedTypes = ["image/png", "image/jpeg", "image/jpg"];
const maxSize = 2000000; // 2mb

export async function getSignedURL(type: string, size: number) {
    const user = await isAuthorized();

    if (!user) {
        return { failure: "not authenticated" };
    }

    if (!acceptedTypes.includes(type)) {
        return { failure: "invalid file type" };
    }

    if (size > maxSize) {
        return { failure: "file too large" };
    }

    const extension = type.split("/")[1];
    const key = `users/${user.id}/profile-picture/image.${extension}`;

    const putObjectCommand = new PutObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME!,
        Key: key,
        ContentType: type,
        ContentLength: size,
        Metadata: {
            userId: user.id,
        },
    });

    const url = await getSignedUrl(
        s3Client,
        putObjectCommand,
        { expiresIn: 3600 } // 1 hour
    );

    // BUILD FULL PUBLIC URL for database storage
    const publicUrl = `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.REGION_AWS}.amazonaws.com/${key}`;

    return { 
        success: { 
            url,      // presigned upload URL (expires)
            key,      // S3 key
            publicUrl // permanent public URL for database
        } 
    };
}
