import { SNSClient } from '@aws-sdk/client-sns';

const snsClient = new SNSClient({
    region: process.env.REGION_AWS!,
    credentials: {
        accessKeyId: process.env.ACCESS_KEY_ID_AWS!,
        secretAccessKey: process.env.SECRET_ACCESS_KEY_AWS!,
    },
});

export default snsClient;
