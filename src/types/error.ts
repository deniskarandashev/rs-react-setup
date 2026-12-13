// export type WeatherErrorType = 'city-not-found' | 'server' | 'network' | 'unknown';
export type WeatherErrorType =
  | 'city-not-found'
  | 'invalid-request'
  | 'invalid-response'
  | 'network'
  | 'rate-limit'
  | 'server'
  | 'unknown';
