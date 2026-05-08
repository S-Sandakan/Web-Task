using AutoMapper;
using SalesOrderApp.Application.DTOs;
using SalesOrderApp.Domain.Entities;

namespace SalesOrderApp.Application.Mappings;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        // Client mappings
        CreateMap<Client, ClientListDto>();
        CreateMap<Client, ClientDto>();

        // Item mappings
        CreateMap<Item, ItemDto>();

        // SalesOrder mappings
        CreateMap<SalesOrder, SalesOrderListDto>()
            .ForMember(dest => dest.ClientName, opt => opt.MapFrom(src => src.Client.ClientName));

        CreateMap<SalesOrder, SalesOrderDto>()
            .ForMember(dest => dest.ClientName, opt => opt.MapFrom(src => src.Client.ClientName));

        CreateMap<CreateSalesOrderDto, SalesOrder>()
            .ForMember(dest => dest.OrderId, opt => opt.Ignore())
            .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
            .ForMember(dest => dest.Client, opt => opt.Ignore());

        // SalesOrderLine mappings
        CreateMap<SalesOrderLine, SalesOrderLineDto>()
            .ForMember(dest => dest.ItemCode, opt => opt.MapFrom(src => src.Item.ItemCode))
            .ForMember(dest => dest.Description, opt => opt.MapFrom(src => src.Item.Description));

        CreateMap<CreateSalesOrderLineDto, SalesOrderLine>()
            .ForMember(dest => dest.LineId, opt => opt.Ignore())
            .ForMember(dest => dest.OrderId, opt => opt.Ignore())
            .ForMember(dest => dest.SalesOrder, opt => opt.Ignore())
            .ForMember(dest => dest.Item, opt => opt.Ignore());
    }
}
