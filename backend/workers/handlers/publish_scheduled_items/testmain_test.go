package publishscheduleditems

import (
	"os"
	"testing"

	wth "myapp/backend/workers/internal/testhelper"
)

func TestMain(m *testing.M) {
	os.Exit(wth.RunWithDBLock(m))
}
