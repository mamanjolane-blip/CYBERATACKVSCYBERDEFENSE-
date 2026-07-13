# Exemple de script Verse pour UEFN.
# Un "device" que tu peux placer dans ton île Fortnite.
# Quand la partie commence, il affiche un message dans les logs.

using { /Fortnite.com/Devices }
using { /Verse.org/Simulation }

hello_world_device := class(creative_device):

    # Appelé quand l'appareil démarre dans la partie.
    OnBegin<override>()<suspends> : void =
        Print("Bonjour depuis UEFN !")
