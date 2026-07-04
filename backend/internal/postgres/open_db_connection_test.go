package postgres

import (
	"testing"

	"github.com/google/go-cmp/cmp"
)

func Test_sanitizeDatabaseURL(t *testing.T) {
	tests := []struct {
		name string
		raw  string
		want string
	}{
		{
			name: "Prisma形式のURLからschemaパラメータを除去する",
			raw:  "postgresql://app_user:pass@localhost:5432/myapp?schema=public&host=/cloudsql/proj:region:instance",
			want: "postgresql://app_user:pass@localhost:5432/myapp?host=%2Fcloudsql%2Fproj%3Aregion%3Ainstance",
		},
		{
			name: "schemaパラメータがない場合はそのまま返す",
			raw:  "postgresql://app_user:pass@localhost:5432/myapp?host=/cloudsql/proj:region:instance",
			want: "postgresql://app_user:pass@localhost:5432/myapp?host=%2Fcloudsql%2Fproj%3Aregion%3Ainstance",
		},
		{
			name: "クエリパラメータがないURLはそのまま返す",
			raw:  "postgresql://app_user:pass@localhost:5432/myapp",
			want: "postgresql://app_user:pass@localhost:5432/myapp",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := sanitizeDatabaseURL(tt.raw)
			if diff := cmp.Diff(tt.want, got); diff != "" {
				t.Errorf("(-want +got):\n%s", diff)
			}
		})
	}
}
