using Microsoft.EntityFrameworkCore;
using SalesOrderApp.Application.Interfaces;
using SalesOrderApp.Domain.Entities;
using SalesOrderApp.Infrastructure.Data;

namespace SalesOrderApp.Infrastructure.Repositories;

public class SalesOrderRepository : ISalesOrderRepository
{
    private readonly AppDbContext _context;

    public SalesOrderRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<SalesOrder>> GetAllAsync()
    {
        return await _context.SalesOrders
            .Include(o => o.Client)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();
    }

    public async Task<SalesOrder?> GetByIdAsync(int id)
    {
        return await _context.SalesOrders
            .Include(o => o.Client)
            .Include(o => o.Lines)
                .ThenInclude(l => l.Item)
            .FirstOrDefaultAsync(o => o.OrderId == id);
    }

    public async Task<SalesOrder> CreateAsync(SalesOrder order)
    {
        _context.SalesOrders.Add(order);
        await _context.SaveChangesAsync();
        return order;
    }

    public async Task<SalesOrder> UpdateAsync(SalesOrder order)
    {
        // Remove existing lines that are no longer present
        var existingLines = await _context.SalesOrderLines
            .Where(l => l.OrderId == order.OrderId)
            .ToListAsync();

        _context.SalesOrderLines.RemoveRange(existingLines);

        // Update the order
        _context.SalesOrders.Update(order);
        await _context.SaveChangesAsync();
        return order;
    }
}
