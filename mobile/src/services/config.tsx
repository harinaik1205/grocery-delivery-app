import { Platform } from 'react-native';

// export const BASE_URL = 'http://192.168.1.19:3000/api';
export const SOCKET_URL = 'http://192.168.1.19:3000';

export const GOOGLE_MAPS_API_KEY = 'AIzaSyBhJSavFevtZhpOJVr-wVYa6K4rYzBRUJg';
export const BASE_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:3000/api'
    : 'http://localhost:3000/api';
export const BRANCH_ID = '6a873dfa1e4b7c320caa915e';
