// Shared OTP store across API routes
type OTPData = {
  code: string;
  expiresAt: number;
  attempts: number;
};

class OTPStore {
  private store: Map<string, OTPData>;

  constructor() {
    this.store = new Map();
    // Cleanup expired OTPs every 10 minutes
    setInterval(() => {
      this.cleanup();
    }, 10 * 60 * 1000);
  }

  set(phone: string, data: OTPData): void {
    this.store.set(phone, data);
    console.log(`[STORE] Set OTP for ${phone}, store size: ${this.store.size}`);
  }

  get(phone: string): OTPData | undefined {
    const data = this.store.get(phone);
    console.log(`[STORE] Get OTP for ${phone}, found: ${!!data}`);
    return data;
  }

  delete(phone: string): void {
    this.store.delete(phone);
    console.log(`[STORE] Deleted OTP for ${phone}, store size: ${this.store.size}`);
  }

  private cleanup(): void {
    const now = Date.now();
    const entries = Array.from(this.store.entries());
    entries.forEach(([phone, data]) => {
      if (data.expiresAt < now) {
        this.store.delete(phone);
        console.log(`[STORE] Cleaned up expired OTP for ${phone}`);
      }
    });
  }
}

// Use global to persist across hot reloads in development
declare global {
  var otpStore: OTPStore | undefined;
}

export const otpStore = global.otpStore || new OTPStore();

if (process.env.NODE_ENV !== 'production') {
  global.otpStore = otpStore;
}
