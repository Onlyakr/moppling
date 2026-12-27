// Opening Moppling when the owner logs in.
#import <ServiceManagement/ServiceManagement.h>
#include <stdint.h>

// 0 off, 1 on, 2 waiting for the owner in System Settings, 3 not possible for this copy of Moppling.
int32_t nib_login_state(void) {
    if (!NSBundle.mainBundle.bundleIdentifier) return 3;
    switch (SMAppService.mainAppService.status) {
        case SMAppServiceStatusEnabled: return 1;
        case SMAppServiceStatusRequiresApproval: return 2;
        default: return 0;
    }
}

void nib_set_login(int32_t on) {
    if (!NSBundle.mainBundle.bundleIdentifier) return;
    if (on) [SMAppService.mainAppService registerAndReturnError:nil];
    else [SMAppService.mainAppService unregisterAndReturnError:nil];
}
