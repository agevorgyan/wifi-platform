import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { RouterOSAPI } from 'node-routeros';

interface RouterCredentials {
  router_ip: string;
  router_username: string;
  router_password: string;
}

@Injectable()
export class MikrotikService {
  private readonly logger = new Logger(MikrotikService.name);

  private connect(creds: RouterCredentials): RouterOSAPI {
    return new RouterOSAPI({
      host: creds.router_ip,
      user: creds.router_username,
      password: creds.router_password,
      port: 8728,
      timeout: 10,
    });
  }

  async allowInternetAccess(
    creds: RouterCredentials,
    mac_address: string,
    ip_address: string,
  ): Promise<void> {
    const conn = this.connect(creds);

    try {
      await conn.connect();

      // Remove existing binding for this MAC to avoid duplicates
      const existing = await conn.write('/ip/hotspot/ip-binding/print', [
        `?mac-address=${mac_address}`,
      ]);
      for (const entry of existing) {
        await conn.write('/ip/hotspot/ip-binding/remove', [`=.id=${entry['.id']}`]);
      }

      // Add bypassed binding — device skips hotspot auth entirely
      await conn.write('/ip/hotspot/ip-binding/add', [
        `=mac-address=${mac_address}`,
        `=address=${ip_address}`,
        '=type=bypassed',
        '=comment=wifi-captive-portal',
      ]);

      this.logger.log(`Internet unlocked for ${mac_address} (${ip_address}) on ${creds.router_ip}`);
    } catch (err: any) {
      const msg = err?.message ?? String(err);

      if (msg.includes('ETIMEDOUT') || msg.includes('ECONNREFUSED') || msg.includes('ENOTFOUND')) {
        this.logger.error(`Router ${creds.router_ip} unreachable: ${msg}`);
        throw new ServiceUnavailableException('Router is not reachable');
      }

      if (msg.includes('cannot log in') || msg.includes('invalid user')) {
        this.logger.error(`Auth failed for ${creds.router_ip}: ${msg}`);
        throw new ServiceUnavailableException('Router authentication failed');
      }

      this.logger.error(`Mikrotik error on ${creds.router_ip}: ${msg}`);
      throw new ServiceUnavailableException('Could not unlock internet access');
    } finally {
      conn.close();
    }
  }
}
