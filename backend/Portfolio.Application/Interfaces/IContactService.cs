using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Portfolio.Application.DTOs;

namespace Portfolio.Application.Interfaces
{
    public interface IContactService
    {
        Task<ContactMessageDto> SubmitMessageAsync(CreateContactMessageRequest request);
        Task<List<ContactMessageDto>> GetAllMessagesAsync();
        Task<bool> MarkAsReadAsync(Guid id);
        Task<bool> DeleteMessageAsync(Guid id);
    }
}
