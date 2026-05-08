using SalesOrderApp.Application.DTOs;

namespace SalesOrderApp.Application.Interfaces;

public interface ISalesOrderService
{
    Task<IEnumerable<SalesOrderListDto>> GetAllOrdersAsync();
    Task<SalesOrderDto?> GetOrderByIdAsync(int id);
    Task<SalesOrderDto> CreateOrderAsync(CreateSalesOrderDto dto);
    Task<SalesOrderDto> UpdateOrderAsync(int id, CreateSalesOrderDto dto);
}
