class ClientRateLimiter {
  constructor(maxRequests, windowMs) {
    this.maxRequests = maxRequests; // 3
    this.windowMs = windowMs;       // 5000 (5 seconds)
    this.requestTimestamps = [];
  }

  /**
   * Evaluates if a request is permitted.
   * @returns {boolean} True if allowed, false if rate limited.
   */
  checkLimit() {
    const now = Date.now();
    
    // Filter out timestamps that are older than the 5-second window
    this.requestTimestamps = this.requestTimestamps.filter(
      (timestamp) => now - timestamp < this.windowMs
    );

    // If we have fewer than 3 requests in the last 5 seconds, log this hit and allow it
    if (this.requestTimestamps.length < this.maxRequests) {
      this.requestTimestamps.push(now);
      return true;
    }

    // Otherwise, limit exceeded
    return false;
  }
}

// Instantiate the limiter globally: 3 requests per 5000 milliseconds
export const databaseLimiter = new ClientRateLimiter(3, 5000);