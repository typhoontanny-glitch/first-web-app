export type Note = {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
};

export type ActionResult = {
  error?: string;
  success?: boolean;
};
