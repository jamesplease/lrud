// @ts-nocheck
import React, { StrictMode, useState } from 'react';
import '@testing-library/jest-dom';
import { render, fireEvent, screen, act } from '@testing-library/react';
import { FocusRoot, FocusNode, useFocusStoreDangerously } from '../index';
import { warning } from '../utils/warning';

describe('StrictMode', () => {
  it('mounts one focus tree and moves focus with the arrow keys', () => {
    let focusStore;

    function TestComponent() {
      focusStore = useFocusStoreDangerously();

      return (
        <>
          <FocusNode focusId="nodeA" data-testid="nodeA">
            A
          </FocusNode>
          <FocusNode focusId="nodeB" data-testid="nodeB">
            B
          </FocusNode>
          <FocusNode focusId="nodeC" data-testid="nodeC">
            C
          </FocusNode>
        </>
      );
    }

    const view = render(
      <StrictMode>
        <FocusRoot>
          <TestComponent />
        </FocusRoot>
      </StrictMode>
    );

    expect(screen.getByTestId('nodeA')).toHaveClass('isFocused');
    expect(screen.getByTestId('nodeA')).toHaveClass('isFocusedLeaf');
    expect(screen.getByTestId('nodeB')).not.toHaveClass('isFocused');
    expect(screen.getByTestId('nodeC')).not.toHaveClass('isFocused');

    const focusState = focusStore.getState();
    expect(focusState.focusedNodeId).toEqual('nodeA');
    expect(focusState.focusHierarchy).toEqual(['root', 'nodeA']);
    expect(focusState.nodes.root.children).toEqual(['nodeA', 'nodeB', 'nodeC']);
    expect(Object.keys(focusState.nodes).sort()).toEqual([
      'nodeA',
      'nodeB',
      'nodeC',
      'root',
    ]);

    fireEvent.keyDown(window, {
      code: 'ArrowRight',
      key: 'ArrowRight',
    });

    expect(focusStore.getState().focusedNodeId).toEqual('nodeB');
    expect(screen.getByTestId('nodeB')).toHaveClass('isFocusedLeaf');
    expect(screen.getByTestId('nodeA')).not.toHaveClass('isFocused');

    fireEvent.keyDown(window, {
      code: 'ArrowRight',
      key: 'ArrowRight',
    });

    expect(focusStore.getState().focusedNodeId).toEqual('nodeC');
    expect(focusStore.getState().nodes.root.children).toEqual([
      'nodeA',
      'nodeB',
      'nodeC',
    ]);

    view.unmount();

    fireEvent.keyDown(window, {
      code: 'ArrowLeft',
      key: 'ArrowLeft',
    });

    expect(warning).toHaveBeenCalledTimes(0);
    expect(console.error).toHaveBeenCalledTimes(0);
  });

  it('appends a child mounted later without duplicating the tree', () => {
    let focusStore;
    let addNode;

    function TestComponent() {
      focusStore = useFocusStoreDangerously();
      const [showC, setShowC] = useState(false);
      addNode = () => setShowC(true);

      return (
        <>
          <FocusNode focusId="nodeA" data-testid="nodeA">
            A
          </FocusNode>
          <FocusNode focusId="nodeB" data-testid="nodeB">
            B
          </FocusNode>
          {showC && (
            <FocusNode focusId="nodeC" data-testid="nodeC">
              C
            </FocusNode>
          )}
        </>
      );
    }

    render(
      <StrictMode>
        <FocusRoot>
          <TestComponent />
        </FocusRoot>
      </StrictMode>
    );

    expect(focusStore.getState().nodes.root.children).toEqual([
      'nodeA',
      'nodeB',
    ]);

    act(() => addNode());

    expect(screen.getByTestId('nodeC')).toBeInTheDocument();
    expect(focusStore.getState().nodes.root.children).toEqual([
      'nodeA',
      'nodeB',
      'nodeC',
    ]);
    expect(focusStore.getState().focusedNodeId).toEqual('nodeA');

    fireEvent.keyDown(window, {
      code: 'ArrowRight',
      key: 'ArrowRight',
    });
    fireEvent.keyDown(window, {
      code: 'ArrowRight',
      key: 'ArrowRight',
    });

    expect(focusStore.getState().focusedNodeId).toEqual('nodeC');
    expect(warning).toHaveBeenCalledTimes(0);
    expect(console.error).toHaveBeenCalledTimes(0);
  });
});
