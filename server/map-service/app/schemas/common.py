from typing import Generic, TypeVar, Optional, Any
from pydantic import BaseModel, Field

T = TypeVar("T")


class ErrorDetail(BaseModel):
    code: str = Field(..., description="Machine-readable error code")
    message: str = Field(..., description="Human-readable error description")
    path: Optional[str] = Field(None, description="Request URL path where error occurred")
    details: Optional[Any] = Field(None, description="Additional context or validation details")


class ApiResponse(BaseModel, Generic[T]):
    success: bool = Field(True, description="Indicates call status")
    data: Optional[T] = Field(None, description="Payload returned by the API")
    error: Optional[ErrorDetail] = Field(None, description="Error detail if request failed")
