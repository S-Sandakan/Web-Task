using Microsoft.EntityFrameworkCore;
using SalesOrderApp.Domain.Entities;

namespace SalesOrderApp.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Client> Clients => Set<Client>();
    public DbSet<Item> Items => Set<Item>();
    public DbSet<SalesOrder> SalesOrders => Set<SalesOrder>();
    public DbSet<SalesOrderLine> SalesOrderLines => Set<SalesOrderLine>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ── Client ──
        modelBuilder.Entity<Client>(entity =>
        {
            entity.HasKey(e => e.ClientId);
            entity.Property(e => e.ClientName).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Address1).HasMaxLength(200);
            entity.Property(e => e.Address2).HasMaxLength(200);
            entity.Property(e => e.Address3).HasMaxLength(200);
            entity.Property(e => e.Suburb).HasMaxLength(100);
            entity.Property(e => e.State).HasMaxLength(100);
            entity.Property(e => e.PostCode).HasMaxLength(20);
        });

        // ── Item ──
        modelBuilder.Entity<Item>(entity =>
        {
            entity.HasKey(e => e.ItemId);
            entity.Property(e => e.ItemCode).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Description).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Price).HasColumnType("decimal(18,2)");
        });

        // ── SalesOrder ──
        modelBuilder.Entity<SalesOrder>(entity =>
        {
            entity.HasKey(e => e.OrderId);
            entity.Property(e => e.InvoiceNo).HasMaxLength(50);
            entity.Property(e => e.ReferenceNo).HasMaxLength(100);
            entity.Property(e => e.Note).HasMaxLength(500);
            entity.Property(e => e.TotalExcl).HasColumnType("decimal(18,2)");
            entity.Property(e => e.TotalTax).HasColumnType("decimal(18,2)");
            entity.Property(e => e.TotalIncl).HasColumnType("decimal(18,2)");
            entity.Property(e => e.InvoiceDate).HasColumnType("date");
            entity.Property(e => e.CreatedAt).HasDefaultValueSql("datetime('now')");

            entity.HasOne(e => e.Client)
                .WithMany(c => c.SalesOrders)
                .HasForeignKey(e => e.ClientId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasMany(e => e.Lines)
                .WithOne(l => l.SalesOrder)
                .HasForeignKey(l => l.OrderId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // ── SalesOrderLine ──
        modelBuilder.Entity<SalesOrderLine>(entity =>
        {
            entity.HasKey(e => e.LineId);
            entity.Property(e => e.Note).HasMaxLength(500);
            entity.Property(e => e.Quantity).HasColumnType("decimal(18,2)");
            entity.Property(e => e.Price).HasColumnType("decimal(18,2)");
            entity.Property(e => e.TaxRate).HasColumnType("decimal(5,2)");
            entity.Property(e => e.ExclAmount).HasColumnType("decimal(18,2)");
            entity.Property(e => e.TaxAmount).HasColumnType("decimal(18,2)");
            entity.Property(e => e.InclAmount).HasColumnType("decimal(18,2)");

            entity.HasOne(e => e.Item)
                .WithMany(i => i.SalesOrderLines)
                .HasForeignKey(e => e.ItemId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // ── Seed Data: Clients ──
        modelBuilder.Entity<Client>().HasData(
            new Client { ClientId = 1, ClientName = "Acme Corporation", Address1 = "100 George Street", Address2 = "Level 15", Suburb = "Sydney", State = "NSW", PostCode = "2000" },
            new Client { ClientId = 2, ClientName = "TechNova Solutions", Address1 = "250 Collins Street", Address2 = "Suite 800", Suburb = "Melbourne", State = "VIC", PostCode = "3000" },
            new Client { ClientId = 3, ClientName = "Green Valley Farms", Address1 = "45 Adelaide Terrace", Suburb = "Perth", State = "WA", PostCode = "6000" },
            new Client { ClientId = 4, ClientName = "Pacific Traders Pty Ltd", Address1 = "78 Queen Street", Address2 = "Building B", Address3 = "Unit 3", Suburb = "Brisbane", State = "QLD", PostCode = "4000" },
            new Client { ClientId = 5, ClientName = "Southern Star Logistics", Address1 = "12 King William Street", Suburb = "Adelaide", State = "SA", PostCode = "5000" }
        );

        // ── Seed Data: Items ──
        modelBuilder.Entity<Item>().HasData(
            new Item { ItemId = 1, ItemCode = "WDG-001", Description = "Standard Widget", Price = 25.00m },
            new Item { ItemId = 2, ItemCode = "WDG-002", Description = "Premium Widget", Price = 45.50m },
            new Item { ItemId = 3, ItemCode = "WDG-003", Description = "Deluxe Widget Pro", Price = 89.99m },
            new Item { ItemId = 4, ItemCode = "SVC-001", Description = "Installation Service", Price = 150.00m },
            new Item { ItemId = 5, ItemCode = "SVC-002", Description = "Maintenance Plan (Monthly)", Price = 75.00m },
            new Item { ItemId = 6, ItemCode = "SVC-003", Description = "Consulting - Per Hour", Price = 120.00m },
            new Item { ItemId = 7, ItemCode = "HW-001", Description = "Network Cable (1m)", Price = 8.50m },
            new Item { ItemId = 8, ItemCode = "HW-002", Description = "Wireless Router", Price = 199.99m },
            new Item { ItemId = 9, ItemCode = "HW-003", Description = "USB Hub (4-Port)", Price = 34.95m },
            new Item { ItemId = 10, ItemCode = "SW-001", Description = "Software License - Basic", Price = 299.00m }
        );
    }
}
