export interface ApiSuccess<T> {
  success: true
  data: T
}

export interface ApiFailure {
  success: false
  code?: string
  message?: string
  errors?: { field: string; message: string }[]
}
