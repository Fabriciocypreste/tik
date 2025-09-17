
export interface Channel {
  id: string;
  name: string;
  logo: string;
  url: string;
  category: string;
  description?: string;
  language?: string;
  country?: string;
}

export interface Category {
  id: string;
  name: string;
  channels: Channel[];
}
