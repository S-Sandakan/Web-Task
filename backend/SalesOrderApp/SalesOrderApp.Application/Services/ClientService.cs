using AutoMapper;
using SalesOrderApp.Application.DTOs;
using SalesOrderApp.Application.Interfaces;

namespace SalesOrderApp.Application.Services;

public class ClientService : IClientService
{
    private readonly IClientRepository _repository;
    private readonly IMapper _mapper;

    public ClientService(IClientRepository repository, IMapper mapper)
    {
        _repository = repository;
        _mapper = mapper;
    }

    public async Task<IEnumerable<ClientListDto>> GetAllClientsAsync()
    {
        var clients = await _repository.GetAllAsync();
        return _mapper.Map<IEnumerable<ClientListDto>>(clients);
    }

    public async Task<ClientDto?> GetClientByIdAsync(int id)
    {
        var client = await _repository.GetByIdAsync(id);
        return client == null ? null : _mapper.Map<ClientDto>(client);
    }
}
