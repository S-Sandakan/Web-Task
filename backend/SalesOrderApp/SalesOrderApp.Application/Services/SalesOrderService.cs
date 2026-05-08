using AutoMapper;
using SalesOrderApp.Application.DTOs;
using SalesOrderApp.Application.Interfaces;
using SalesOrderApp.Domain.Entities;

namespace SalesOrderApp.Application.Services;

public class SalesOrderService : ISalesOrderService
{
    private readonly ISalesOrderRepository _repository;
    private readonly IMapper _mapper;

    public SalesOrderService(ISalesOrderRepository repository, IMapper mapper)
    {
        _repository = repository;
        _mapper = mapper;
    }

    public async Task<IEnumerable<SalesOrderListDto>> GetAllOrdersAsync()
    {
        var orders = await _repository.GetAllAsync();
        return _mapper.Map<IEnumerable<SalesOrderListDto>>(orders);
    }

    public async Task<SalesOrderDto?> GetOrderByIdAsync(int id)
    {
        var order = await _repository.GetByIdAsync(id);
        return order == null ? null : _mapper.Map<SalesOrderDto>(order);
    }

    public async Task<SalesOrderDto> CreateOrderAsync(CreateSalesOrderDto dto)
    {
        var order = _mapper.Map<SalesOrder>(dto);
        order.CreatedAt = DateTime.UtcNow;

        var created = await _repository.CreateAsync(order);
        
        // Re-fetch to include navigation properties
        var result = await _repository.GetByIdAsync(created.OrderId);
        return _mapper.Map<SalesOrderDto>(result!);
    }

    public async Task<SalesOrderDto> UpdateOrderAsync(int id, CreateSalesOrderDto dto)
    {
        var existing = await _repository.GetByIdAsync(id);
        if (existing == null)
            throw new KeyNotFoundException($"Sales order with ID {id} not found.");

        // Update scalar properties
        existing.ClientId = dto.ClientId;
        existing.InvoiceNo = dto.InvoiceNo;
        existing.InvoiceDate = dto.InvoiceDate;
        existing.ReferenceNo = dto.ReferenceNo;
        existing.Note = dto.Note;
        existing.TotalExcl = dto.TotalExcl;
        existing.TotalTax = dto.TotalTax;
        existing.TotalIncl = dto.TotalIncl;

        // Replace line items
        existing.Lines.Clear();
        foreach (var lineDto in dto.Lines)
        {
            existing.Lines.Add(_mapper.Map<SalesOrderLine>(lineDto));
        }

        var updated = await _repository.UpdateAsync(existing);
        
        // Re-fetch to include navigation properties
        var result = await _repository.GetByIdAsync(updated.OrderId);
        return _mapper.Map<SalesOrderDto>(result!);
    }
}
