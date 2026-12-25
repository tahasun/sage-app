// Price value object - immutable, handles currency calculations
export class Price {
  private readonly amount: number;

  constructor(amount: number) {
    if (amount < 0) {
      throw new Error('Price cannot be negative');
    }
    this.amount = amount;
  }

  getAmount(): number {
    return this.amount;
  }

  add(other: Price): Price {
    return new Price(this.amount + other.getAmount());
  }

  subtract(other: Price): Price {
    const result = this.amount - other.getAmount();
    if (result < 0) {
      throw new Error('Result cannot be negative');
    }
    return new Price(result);
  }

  multiply(factor: number): Price {
    return new Price(Math.round(this.amount * factor));
  }

  applyDiscount(percentage: number): Price {
    if (percentage < 0 || percentage > 100) {
      throw new Error('Discount must be between 0 and 100');
    }
    return new Price(Math.round(this.amount * (1 - percentage / 100)));
  }

  equals(other: Price): boolean {
    return this.amount === other.getAmount();
  }

  // Format as Bangla taka
  format(): string {
    return `${this.amount} ৳`;
  }

  // Format with Bangla numerals
  formatBangla(): string {
    const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    const banglaAmount = this.amount
      .toString()
      .split('')
      .map((d) => banglaDigits[parseInt(d)] || d)
      .join('');
    return `${banglaAmount} ৳`;
  }
}
