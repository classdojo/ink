export interface Suggestion {
  label: string;
  value: string;
  description?: string;
}

export interface AutocompleteProvider {
  match(input: string): boolean;
  suggest(input: string): Suggestion[] | Promise<Suggestion[]>;
}
