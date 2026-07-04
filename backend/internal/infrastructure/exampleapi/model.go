package exampleapi

import "time"

type GetWidgetInput struct {
	WidgetID string
}

type GetWidgetOutput struct {
	ID        string
	Name      string
	CreatedAt time.Time
}

type CreateWidgetInput struct {
	Name string
}

type CreateWidgetOutput struct {
	ID string
}
