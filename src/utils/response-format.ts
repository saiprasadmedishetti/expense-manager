type ResponseType<T> = {
  status: number;
  success: boolean;
  message: string;
  data?: T;
};

export const formatResponse = <T>({
  status,
  success,
  message,
  data,
}: ResponseType<T>) => {
  if (success) {
    return {
      success,
      status,
      message,
      ...data,
    };
  }
  return {
    success: false,
    status,
    message,
  };
};
