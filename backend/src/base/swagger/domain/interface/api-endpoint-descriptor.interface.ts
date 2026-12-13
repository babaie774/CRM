export interface ApiEndpointResponse {
  status: number;
  description: string;
}

export interface ApiEndpointDescriptor {
  summary: string;
  description: string;
  responses: ApiEndpointResponse[];
  isDeprecated?: boolean;
}
