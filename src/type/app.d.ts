export interface IThread {
  id?: number;
  content?: string;
  image?: IThreadImage[];
  userId?: number;
  threadId?: number;
  author?: IUser;
  repostOfId?: number | null;
  repostOf?: IThread | null;
  isEdited?: boolean;
  isPinned?: boolean;
  poll?: IPoll | null;
  create?: number;
  _count?: {
    replies: number;
    like: number;
    reposts?: number;
  };
}

interface IThreadImage {
  id?: number;
  image?: string;
}

export interface IPollOption {
  id: number;
  pollId: number;
  text: string;
  _count?: {
    votes: number;
  };
}

export interface IPollVote {
  userId: number;
  optionId: number;
}

export interface IPoll {
  id: number;
  threadId: number;
  expiresAt: string;
  options: IPollOption[];
  votes: IPollVote[];
}

export interface IUser {
  id: number;
  username: string;
  fullname: string;
  email: string;
  role?: "USER" | "ADMIN";
  profile?: IProfile;
  follower: IFollower;
  following: IFollowing;
}

export interface IProfile {
  id: number;
  bio?: string;
  avatar?: string;
  cover?: string;
  user: IUser;
  userId?: number;
}

export interface IFollower {
  followerId?: number;
  followingId?: number;
  id: number;
  fullname: string;
  username: string;
  profile?: IProfile;
  length: number;
}

export interface IFollowing {
  followerId?: number;
  followingId?: number;
  id: number;
  fullname: string;
  username: string;
  profile?: IProfile;
  length: number;
}
