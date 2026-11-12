export interface OwnerVoteOption {
  id: string;
  label: string;
  displayOrder: number;
  castCount: number | null;
  percentage: number | null;
}

export interface OwnerVoteUnit {
  unitId: string;
  unitCode: string;
  votedOptionId: string | null;
  votedOptionLabel: string | null;
  castAtUtc: string | null;
  castSource: 'Owner' | 'Staff' | null;
  canVote: boolean;
  cannotVoteReason: string | null;
}

export interface OwnerVote {
  id: string;
  buildingId: string;
  buildingName: string;
  title: string;
  description: string | null;
  status: 'Open' | 'Closed' | 'Cancelled';
  weightType: string;
  majorityRule: string;
  isInformative: boolean;
  quorumPercentage: number;
  openedAtUtc: string | null;
  closedAtUtc: string | null;
  cancelledAtUtc: string | null;
  cancelReason: string | null;
  totalUnits: number;
  participatingUnits: number;
  quorumReached: boolean;
  resultsVisible: boolean;
  approvedOptionId: string | null;
  winningOptionId: string | null;
  isTie: boolean;
  options: OwnerVoteOption[];
  myUnits: OwnerVoteUnit[];
}

export interface OwnerVoteCastRequest {
  unitId: string;
  voteOptionId: string;
}
