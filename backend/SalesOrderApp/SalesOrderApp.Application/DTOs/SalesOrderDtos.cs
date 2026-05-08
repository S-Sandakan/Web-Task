using System.ComponentModel.DataAnnotations;

namespace SalesOrderApp.Application.DTOs;

// List DTO for home screen grid
public class SalesOrderListDto
{
    public int OrderId { get; set; }
    public string ClientName { get; set; } = string.Empty;
    public string? InvoiceNo { get; set; }
    public DateTime? InvoiceDate { get; set; }
    public string? ReferenceNo { get; set; }
    public decimal TotalExcl { get; set; }
    public decimal TotalTax { get; set; }
    public decimal TotalIncl { get; set; }
}

// Full DTO for single order view/edit
public class SalesOrderDto
{
    public int OrderId { get; set; }
    public int ClientId { get; set; }
    public string ClientName { get; set; } = string.Empty;
    public string? InvoiceNo { get; set; }
    public DateTime? InvoiceDate { get; set; }
    public string? ReferenceNo { get; set; }
    public string? Note { get; set; }
    public decimal TotalExcl { get; set; }
    public decimal TotalTax { get; set; }
    public decimal TotalIncl { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<SalesOrderLineDto> Lines { get; set; } = new();
}

public class SalesOrderLineDto
{
    public int LineId { get; set; }
    public int ItemId { get; set; }
    public string? ItemCode { get; set; }
    public string? Description { get; set; }
    public string? Note { get; set; }
    public decimal Quantity { get; set; }
    public decimal Price { get; set; }
    public decimal TaxRate { get; set; }
    public decimal ExclAmount { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal InclAmount { get; set; }
}

// Create/Update DTOs
public class CreateSalesOrderDto
{
    [Required]
    public int ClientId { get; set; }
    public string? InvoiceNo { get; set; }
    public DateTime? InvoiceDate { get; set; }
    public string? ReferenceNo { get; set; }
    public string? Note { get; set; }
    public decimal TotalExcl { get; set; }
    public decimal TotalTax { get; set; }
    public decimal TotalIncl { get; set; }
    
    [Required]
    [MinLength(1, ErrorMessage = "At least one line item is required.")]
    public List<CreateSalesOrderLineDto> Lines { get; set; } = new();
}

public class CreateSalesOrderLineDto
{
    [Required]
    public int ItemId { get; set; }
    public string? Note { get; set; }

    [Range(0.01, double.MaxValue, ErrorMessage = "Quantity must be greater than 0.")]
    public decimal Quantity { get; set; }

    [Range(0, double.MaxValue)]
    public decimal Price { get; set; }

    [Range(0, 100)]
    public decimal TaxRate { get; set; }

    public decimal ExclAmount { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal InclAmount { get; set; }
}
