import { Component } from 'react';

// If a 3D section breaks, only that section goes. `onFail` lets the parent put
// the flat version in its place; without this the whole page would go blank.
export default class Boundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.warn('A 3D section stopped, showing the flat version.', error);
    this.props.onFail?.();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
