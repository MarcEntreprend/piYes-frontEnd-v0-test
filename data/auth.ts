// Mock data for the Auth domain (openapi.yaml tag: Auth).
// Base path: `/api/v1/auth/*`
import type {
  AuthResponse,
  AuthUser,
  MfaRequired,
  SignupRequest,
  LoginRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  SessionOtpRequest,
  OtpVerifyRequest,
} from './types'

// ------------------------------------------------ AuthUser / AuthResponse

export const mockAuthUser: AuthUser = {
  id: 'usr_001',
  name: 'Naïka Jean-Baptiste',
  tag: '@naika',
  email: 'naika.jb@gmail.com',
  phone: '+509 3 44 12 88',
  accountNumber: 'PY-0017-4421',
  avatarUrl: '/placeholder-user.jpg',
  balance: 48250.75, // HTG en gourdes (décimales)
  isDeviceVerified: true,
  hasPin: true,
  initials: 'NJ',
  avatarColor: 'primary',
  verified: true,
}

export const mockAccessToken =
  'mock-jwt-access-token-24h.piyes.e30='

export const mockRefreshTokenCookie =
  'piyes_refresh=mock-refresh-token-30d; HttpOnly; Path=/; Max-Age=2592000; SameSite=Lax'

export const mockAuthResponse: AuthResponse = {
  user: mockAuthUser,
  token: mockAccessToken,
}

// Login sur un nouvel appareil → MFA requis.
export const mockMfaRequired: MfaRequired = {
  mfaRequired: true,
  requestId: 'mfa_req_9f2a1c',
  message: 'Nouvo aparèy detekte. Antre kòd OTP a pou verifye sesyon an.',
}

// ------------------------------------------------ Request payloads (mock)

export const mockSignupRequest: SignupRequest = {
  firstName: 'Naïka',
  lastName: 'Jean-Baptiste',
  email: 'naika.jb@gmail.com',
  phone: '+509 3 44 12 88',
  password: 'piyes123456',
  device: 'Samsung A15',
  accountType: 'individual',
}

export const mockLoginRequest: LoginRequest = {
  phone: '+509 3 44 12 88',
  password: 'piyes123456',
  device: 'Samsung A15',
}

export const mockSessionOtpRequest: SessionOtpRequest = {
  requestId: mockMfaRequired.requestId,
  otpCode: '123456',
}

export const mockOtpVerifyRequest: OtpVerifyRequest = {
  email: 'naika.jb@gmail.com',
  otpCode: '123456',
}

export const mockForgotPasswordRequest: ForgotPasswordRequest = {
  email: 'naika.jb@gmail.com',
}

export const mockResetPasswordRequest: ResetPasswordRequest = {
  email: 'naika.jb@gmail.com',
  otpCode: '123456',
  newPassword: 'nouvoModpas123',
}

// Les codes OTP « de démo » que le frontend peut afficher / valider.
export const mockOtpCodes = {
  sessionOtp: '123456',
  verifyOtp: '654321',
  resetOtp: '123456',
}

// --------------------------------------------------------------- Responses

export const mockOtpRequested = {
  message: 'Kòd OTP la voye.',
  expiresInSeconds: 900, // TTL 15 min, 5 tentatives
}

export const mockPasswordResetSent = {
  message: 'Enstriksyon yo voye sou boit mail la.',
}

export const mockPasswordResetDone = {
  message: 'Modpas ou chanje. Ou ka konekte kounye a.',
}

export const mockLoggedOut = {
  message: 'Ou dekonekte tout sesyon yo.',
}

export const mockRefreshed = {
  token: 'mock-jwt-access-token-refreshed.piyes.e30=',
}
