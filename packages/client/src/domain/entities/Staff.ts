export interface StaffProps {
  id: string;
  name: string;
  nameBn: string;
  isActive: boolean;
}

export interface CreateStaffInput {
  nameBn: string;
}

// Staff domain entity - represents a stylist/employee
export class Staff {
  private readonly id: string;
  private readonly name: string;
  private readonly nameBn: string;
  private readonly isActive: boolean;

  constructor(props: StaffProps) {
    this.id = props.id;
    this.name = props.name;
    this.nameBn = props.nameBn;
    this.isActive = props.isActive;
  }

  getId(): string {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  getNameBn(): string {
    return this.nameBn;
  }

  getIsActive(): boolean {
    return this.isActive;
  }
}
