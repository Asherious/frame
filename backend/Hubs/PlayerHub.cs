using Microsoft.AspNetCore.SignalR;

namespace ProjectFilms.Backend.Hubs;

public class PlayerHub : Hub
{
    public async Task JoinGroup(string movieId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, movieId);
    }

    public async Task LeaveGroup(string movieId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, movieId);
    }

    public async Task BroadcastTimeUpdate(string movieId, double position, bool isPlaying)
    {
        await Clients.OthersInGroup(movieId)
            .SendAsync("ReceiveTimeUpdate", Context.ConnectionId, position, isPlaying);
    }

    public async Task BroadcastSeek(string movieId, double position)
    {
        await Clients.OthersInGroup(movieId)
            .SendAsync("ReceiveSeek", Context.ConnectionId, position);
    }
}
