import path from 'path';
import { fileURLToPath } from 'url';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROTO_PATH = path.resolve(__dirname, '../../proto/auth.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const protoDescriptor = grpc.loadPackageDefinition(packageDefinition) as any;
const authProto = protoDescriptor.urbanpulse.auth.v1;

export class AuthGrpcClient {
  private client: any;

  constructor(targetHost: string = 'localhost:50051') {
    this.client = new authProto.AuthService(targetHost, grpc.credentials.createInsecure());
  }

  public validateToken(accessToken: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.client.validateToken({ accessToken }, (err: any, response: any) => {
        if (err) return reject(err);
        resolve(response);
      });
    });
  }

  public verifyTenant(tenantId: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.client.verifyTenant({ tenantId }, (err: any, response: any) => {
        if (err) return reject(err);
        resolve(response);
      });
    });
  }
}
