using System;
using System.Collections.Generic;
using System.Security.Claims;

namespace Portfolio.Application.Interfaces
{
    public interface IJwtTokenGenerator
    {
        (string token, DateTime expiration) GenerateToken(string userId, string email, string fullName, IEnumerable<string> roles);
    }
}
