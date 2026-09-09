using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Portfolio.Application.DTOs;
using Portfolio.Application.Interfaces;
using Portfolio.Domain.Entities;
using Portfolio.Infrastructure.Persistence;

namespace Portfolio.Infrastructure.Services
{
    public class ContactService : IContactService
    {
        private readonly ApplicationDbContext _dbContext;

        public ContactService(ApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<ContactMessageDto> SubmitMessageAsync(CreateContactMessageRequest request)
        {
            var msg = new ContactMessage
            {
                Name = request.Name,
                Email = request.Email,
                Subject = request.Subject,
                Message = request.Message,
                IsRead = false,
                CreatedAt = DateTime.UtcNow
            };

            _dbContext.ContactMessages.Add(msg);
            await _dbContext.SaveChangesAsync();

            return MapToDto(msg);
        }

        public async Task<List<ContactMessageDto>> GetAllMessagesAsync()
        {
            var list = await _dbContext.ContactMessages
                .OrderByDescending(m => m.CreatedAt)
                .ToListAsync();

            return list.Select(MapToDto).ToList();
        }

        public async Task<bool> MarkAsReadAsync(Guid id)
        {
            var msg = await _dbContext.ContactMessages.FindAsync(id);
            if (msg == null) return false;

            msg.IsRead = true;
            await _dbContext.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteMessageAsync(Guid id)
        {
            var msg = await _dbContext.ContactMessages.FindAsync(id);
            if (msg == null) return false;

            _dbContext.ContactMessages.Remove(msg);
            await _dbContext.SaveChangesAsync();
            return true;
        }

        private static ContactMessageDto MapToDto(ContactMessage m) => new()
        {
            Id = m.Id,
            Name = m.Name,
            Email = m.Email,
            Subject = m.Subject,
            Message = m.Message,
            IsRead = m.IsRead,
            CreatedAt = m.CreatedAt
        };
    }
}
