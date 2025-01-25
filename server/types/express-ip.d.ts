declare module 'express-ip' {
  import { RequestHandler } from 'express';

  interface IpInfo {
    clientIp: string;
    range: [number, number];
    country: string;
    region: string;
    timezone: string;
  }

  interface ExpressIpMiddleware {
    getIpInfoMiddleware: RequestHandler;
  }

  function expressIp(): ExpressIpMiddleware;

  export = expressIp;
}
