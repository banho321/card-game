export interface Card {
  id: number;
  name: string;
  description: string;
  image_url?: string;
  category: string;
  rarity: string;
  created_at: string;
}

export interface DrawResult {
  card: Card;
  drawId: number;
  sessionId: string;
}

export interface DrawingHistory {
  id: number;
  session_id: string;
  card_id: number;
  drawn_at: string;
  player_name: string;
  card_name: string;
  description: string;
  category: string;
  rarity: string;
}

export interface DrawRequest {
  sessionId?: string;
  playerName?: string;
}
